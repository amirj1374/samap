<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <CustomDataTable
    ref="dataTableRef"
    :headers="headers"
    api-resource="back/api/v1/public-category"
    :show-pagination="true"
    :auto-fetch="true"
    :height="550"
    :custom-actions="[
      {
        title: 'ویرایش ✏️',
        component: (props: any) => h(EditBaseGroup, { ...props, onSuccess: handleEditSuccess })
      }
    ]"
  />
</template>

<script lang="ts" setup>
import EditBaseGroup from '@/components/sections/baseGroup/EditBaseGroup.vue';
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { h, ref } from 'vue';

const breadcrumbs = ref([
  {
    title: 'اطلاعات پایه',
    disabled: false,
    href: '#'
  },
  {
    title: 'مدیریت گروه بندی اطلاعات پایه',
    disabled: false,
    href: '#'
  }
]);
const page = ref({ title: 'مدیریت گروه بندی اطلاعات پایه' });
// Reactive data
const dataTableRef = ref();

function handleEditSuccess() {
  dataTableRef.value?.fetchData();
}

// Headers configuration
const headers = [
  {
    title: 'نوع گروه',
    key: 'groupId',
    sortable: true,
    width: 200
  },
  {
    title: 'عنوان گروه',
    key: 'name',
    sortable: true,
    width: 200
  },
  {
    title: 'زیر مجموعه ها',
    key: 'children',
    sortable: true,
    width: 200,
    formatter: (_value: any, item: any) => {
      if (!Array.isArray(item?.children) || item.children.length === 0) {
        return ' - ';
      }
      return item.children
        .filter((child: { active?: boolean }) => child?.active === true)
        .map((child: { description?: string }) => child?.description ?? '')
        .filter(Boolean)
        .join(' - ');
    }
  }
];
</script>
