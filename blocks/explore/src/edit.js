import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, source, items } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Explore" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Title (optional)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<SelectControl
					label={ __( 'Title level', 'cb-istp2027' ) }
					value={ headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
				/>
			</div>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Links come from', 'cb-istp2027' ) }
					selected={ source }
					options={ [
						{ label: __( 'The page hierarchy (automatic)', 'cb-istp2027' ), value: 'auto' },
						{ label: __( 'A list I enter', 'cb-istp2027' ), value: 'manual' },
					] }
					onChange={ ( value ) => setAttributes( { source: value } ) }
				/>
			</div>
			{ 'auto' === source && (
				<p className="description" style={ { padding: '0.75rem 1rem', margin: 0, background: '#fff' } }>
					{ __( 'On a parent page this lists its child pages. On a child page it lists the parent page and the other child pages (not the current one). Order is the pages’ Order value; each card shows the page’s “Page icon” if it has one.', 'cb-istp2027' ) }
				</p>
			) }
			{ 'manual' === source && (
			<RepeaterField
				label={ __( 'Links', 'cb-istp2027' ) }
				value={ items }
				onChange={ ( value ) => setAttributes( { items: value } ) }
				layout="column"
				fields={ [
					{ name: 'icon', label: __( 'Icon (SVG or PNG, optional)', 'cb-istp2027' ), type: 'image' },
					{ name: 'link', label: __( 'Link', 'cb-istp2027' ), type: 'link', linkTarget: true },
					{ name: 'intro', label: __( 'Intro text (optional)', 'cb-istp2027' ), type: 'textarea' },
				] }
				emptyRow={ { icon: 0, iconUrl: '', linkText: '', link: '', linkTarget: false, intro: '' } }
			/>
			) }
		</EditorBlockShell>
	);
}
