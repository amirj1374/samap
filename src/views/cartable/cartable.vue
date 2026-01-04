<script setup lang="ts">
import CartableHistory from '@/components/sections/cartable/cartableHistory/cartableHistory.vue';
import ExpertReport from '@/components/sections/cartable/expertReport/ExpertReport.vue';
import FilterCartable from '@/components/sections/cartable/FilterCartable.vue';
import Reference from '@/components/sections/cartable/reference/Reference.vue';
import Sign from '@/components/sections/cartable/sign/Sign.vue';
import SignList from '@/components/sections/cartable/signList/SignList.vue';
import UploadList from '@/components/sections/cartable/uploadList/uploadList.vue';
//kit
import { api } from '@/services/api';
import { usePermissionsStore } from '@/stores/permissions';
import { CartableStatusTypeOptions, CustomerTypeOptions } from '@/types/enums/global';
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { computed, h, ref } from 'vue';

const permissionsStore = usePermissionsStore();

// Snackbar for notifications
const snackbar = ref(false);
const snackbarMessage = ref('');
const snackbarColor = ref('success');

const showSnackbar = (message: string, color: 'success' | 'error' = 'success') => {
  snackbarMessage.value = message;
  snackbarColor.value = color;
  snackbar.value = true;
};

const breadcrumbs = ref([
  {
    title: 'درخواست ها',
    disabled: false,
    href: '#'
  }
]);
const page = ref({ title: 'کارتابل ها' });
const header = ref([
  {
    title: 'تاریخ ایجاد',
    key: 'requestDate',
    sortable: true,
    editable: true,
    isDate: true
  },
  {
    title: 'تاریخ ویرایش',
    key: 'updateDate',
    sortable: true,
    editable: true,
    width: 250,
    isDate: true,
    formatter: (value: any, item: any) => {
      if (item.updateDate && item.updateTime) {
        return `${item.updateTime} - ${item.updateDate}`;
      }
      return value;
    }
  },
  {
    title: 'کد رهگیری',
    key: 'trackingCode',
    sortable: true,
    width: 250
  },
  {
    title: 'وضعیت',
    key: 'status',
    sortable: true,
    translate: true,
    width: 150,
    options: CartableStatusTypeOptions
  },
  {
    title: 'نام مشتری',
    key: 'customerName',
    sortable: true,
    editable: true,
    width: 200
  },
  {
    title: 'کد مشتری',
    key: 'customerCode',
    sortable: true,
    editable: true,
    width: 150
  },
  {
    title: 'گروه مشتری',
    key: 'customerGroup',
    sortable: true,
    width: 200
  },
  {
    title: 'نوع مشتری',
    key: 'customerType',
    sortable: true,
    translate: true,
    options: CustomerTypeOptions,
    width: 200
  },
  {
    title: 'شعبه ثبت کننده درخواست',
    key: 'branchName',
    sortable: true,
    editable: true
  },
  {
    title: 'کد شعبه ثبت کننده درخواست',
    key: 'branchCode',
    sortable: true,
    editable: true
  },
  {
    title: 'ایجاد شده توسط',
    key: 'createByName',
    sortable: true,
    editable: true,
    width: 200
  },
  {
    title: 'تاریخ مهلت اصلاح شعبه',
    key: 'correctionDeadline',
    sortable: true,
    editable: true,
    isDate: true,
    width: 200
  }
]);

const tableRef = ref();
const tableKey = ref(0);
const preApprovalReport = {
  'گزارش پیش مصوبه اعتبارات': 'preApprovalReport/{id}'
};
const verification = {
  'عملیات تایید': 'noticeReviewApprovalFlow/{id}'
};

const regionPreApprovalReport = {
  'گزارش پیش مصوبه منطقه': 'regionPreApprovalReport/{id}'
};

const loanRequestHistory = {
  'تاریخچه مصوبه': 'loanRequestHistory/{trackingCode}'
};

const flowReport = {
  'گزارش عملیات ': 'flowReportDetail/{id}'
};

// Computed property for custom actions to ensure reactivity
const customActions = computed(() => [
  {
    title: '⚙️ عملیات',
    component: (props: any) => h(Reference, { ...props, onSuccess: handleReferenceSuccess }),
    condition: (item: any) => item.canSubmit === true && item.status === 'IN_PROGRESS'
  },
  {
    title: '✍️امضا',
    component: (props: any) => h(Sign, { ...props, onSuccess: handleReferenceSuccess }),
    condition: (item: any) => item.hasSignPermission === true
  },
  {
    title: '📑 لیست مدارک',
    component: (props: any) =>
      h(UploadList, {
        ...props,
        cartableId: props.item.id,
        trackingCode: props.item.trackingCode,
        loanRequestId: props.item.loanRequestId
      })
  },
  {
    title: '💬 مشاهده نظرات',
    component: (props: any) =>
      h(SignList, {
        ...props,
        item: props.item,
        onSuccess: handleReferenceSuccess
      }),
    condition: (item: any) => item.mainAssignee === true && item.commiteInquiries !== null
  },
  {
    title: 'گزارش کارشناسی',
    component: (props: any) =>
      h(ExpertReport, {
        ...props,
        item: props.item,
        cartableId: props.item.id,
        onSuccess: handleReferenceSuccess
      }),
    condition: (item: any) => {
      return permissionsStore.hasMenuPermission('uploadExpertReport') && item.status === 'IN_PROGRESS';
    }
  },
  {
    title: '📜 تاریخچه کارتابل',
    component: CartableHistory,
    condition: (item: any) => permissionsStore.hasMenuPermission('cartable_history')
  }
  // {
  //   title: '📜 تاریخچه درخواست مصوبه',
  //   component: LoanRequestHistory,
  //   condition: (item: any) => permissionsStore.hasMenuPermission('approval_history')
  // }
]);

async function handleReferenceSuccess() {
  // Refresh data then force re-render so custom action conditions re-evaluate immediately
  await tableRef.value?.fetchData();
  tableKey.value++;
}

// Function for routes that can access item data
const getDynamicRoutes = (item: any) => {
  const baseRoutes: Record<string, string> = {
    ...(permissionsStore.hasMenuPermission('preApprovalReport') && item.status === 'IN_PROGRESS' ? preApprovalReport : {}),
    ...(permissionsStore.hasMenuPermission('directiveReport') && item.canApprove === true ? verification : {}),
    ...(permissionsStore.hasMenuPermission('regionPreApprovalReport') && item.status === 'IN_PROGRESS' ? regionPreApprovalReport : {}),
    ...(permissionsStore.hasMenuPermission('approval_history') ? loanRequestHistory : {}),
    ...(permissionsStore.hasMenuPermission('') ? flowReport : {})
  };

  // Add changeSigner route only if permission exists AND item allows it
  if (permissionsStore.hasMenuPermission('changeSigner') && item.canChangeSigner === true) {
    baseRoutes['تغییر امضا داران'] = 'signer/{id}';
  }

  return baseRoutes;
};
// function getCustomButtons(cartable: any) {
//   const buttons = [];
//   if (permissionsStore.hasMenuPermission('regenerate1016') && cartable.status === 'IN_PROGRESS') {
//     buttons.push({
//       label: '🔄 بروزرسانی فرم 1016',
//       color: 'white',
//       onClick: async () => {
//         try {
//           const response = await api.cartable.regenerate1016(cartable.loanRequestId);
//           await tableRef.value?.fetchData();
//           tableKey.value++;
//           showSnackbar('فرم 1016 با موفقیت بروزرسانی شد', 'success');
//         } catch (error) {
//           console.error('Error in regenerate1016:', error);
//           showSnackbar('خطا در بروزرسانی فرم 1016', 'error');
//         }
//       },
//       disabled: false
//     });
//   }
//
//   if (permissionsStore.hasMenuPermission('regenerateRegionApproval') && cartable.status === 'IN_PROGRESS') {
//     buttons.push({
//       label: '🔄 بروزرسانی پیش مصوبه منطقه',
//       color: 'white',
//       onClick: async () => {
//         try {
//           const response = await api.cartable.regenerateReqionApprovalLetter(cartable.id);
//           await tableRef.value?.fetchData();
//           tableKey.value++;
//           showSnackbar('گزارش پیش مصوبه منطقه با موفقیت بروزرسانی شد', 'success');
//         } catch (error) {
//           console.error('Error in regenerateReqionApprovalLetter:', error);
//           showSnackbar('خطا در بروزرسانی گزارش پیش مصوبه منطقه', 'error');
//         }
//       },
//       disabled: false
//     });
//   }
//
//   if (permissionsStore.hasMenuPermission('regeneratePreApproval') && cartable.status === 'IN_PROGRESS') {
//     buttons.push({
//       label: '🔄 بروزرسانی گزارش پیش نویس مصوبه',
//       color: 'white',
//       onClick: async () => {
//         try {
//           const response = await api.cartable.regenerateCreditApprovals(cartable.id);
//           await tableRef.value?.fetchData();
//           tableKey.value++;
//           showSnackbar('گزارش پیش نویس مصوبه با موفقیت بروزرسانی شد', 'success');
//         } catch (error) {
//           console.error('Error in regenerateCreditApprovals:', error);
//           showSnackbar('خطا در بروزرسانی گزارش پیش نویس مصوبه', 'error');
//         }
//       },
//       disabled: false
//     });
//   }
//
//   if (permissionsStore.hasMenuPermission('regenerateDirective') && cartable.status === 'IN_PROGRESS') {
//     buttons.push({
//       label: '🔄 بروزرسانی گزارش ابلاغیه',
//       color: 'white',
//       onClick: async () => {
//         try {
//           const response = await api.cartable.regenerateCreditSuggestions(cartable.id);
//           await tableRef.value?.fetchData();
//           tableKey.value++;
//           showSnackbar('گزارش ابلاغیه با موفقیت بروزرسانی شد', 'success');
//         } catch (error) {
//           console.error('Error in regenerateCreditSuggestions:', error);
//           showSnackbar('خطا در بروزرسانی گزارش ابلاغیه', 'error');
//         }
//       },
//       disabled: false
//     });
//   }
//   return buttons;
// }
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <!-- Custom Data Table Component -->
  <div class="upload-form">
    <CustomDataTable
      :key="tableKey"
      ref="tableRef"
      :apiResource="`back/api/v1/cartable`"
      :headers="header"
      :height="550"
      :filter-component="FilterCartable"
      :auto-fetch="true"
      :show-pagination="true"
      :show-refresh-button="true"
      :selectable="true"
      :bulkMode="true"
      :custom-actions="customActions"
      :routes="getDynamicRoutes"
      :actions="['filter']"
    />
    <!--      :custom-buttons-fn="getCustomButtons"-->
  </div>

  <!-- Snackbar for notifications -->
  <v-snackbar v-model="snackbar" :color="snackbarColor" :timeout="3000" location="top">
    {{ snackbarMessage }}
    <template v-slot:actions>
      <v-btn color="white" variant="text" @click="snackbar = false"> بستن </v-btn>
    </template>
  </v-snackbar>
</template>
<style scoped>
.upload-page {
  height: 100vh; /* or 100% if its parent is also 100% */
  display: flex;
  flex-direction: column;
}

.upload-form {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}
</style>
